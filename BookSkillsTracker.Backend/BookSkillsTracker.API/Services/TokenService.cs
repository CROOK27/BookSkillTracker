using BookSkillsTracker.API.Models.Dtos;
using BookSkillsTracker.Application.Interfaces;
using BookSkillsTracker.Domain;
using BookSkillsTracker.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using System;
using System.Collections.Generic;
using System.IdentityModel.Tokens.Jwt;
using System.Linq;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using System.Threading.Tasks;

namespace BookSkillsTracker.API.Services
{
    public interface ITokenService
    {
        Task<AuthResponseDto> GenerateTokensAsync(User user, string ipAddress);
        Task<AuthResponseDto> RefreshTokenAsync(string refreshToken, string ipAddress);
        Task<bool> RevokeTokenAsync(string refreshToken, string ipAddress, string reason = null);
        Task<bool> RevokeAllTokensForUserAsync(Guid userId, string ipAddress, string reason = null);
        Task<List<RefreshToken>> GetUserTokensAsync(Guid userId);
        Task<bool> ValidateRefreshTokenAsync(string token);
        Task CleanupExpiredTokensAsync();
    }


    public class TokenService : ITokenService
    {
        private readonly IConfiguration _configuration;
        private readonly IApplicationDbContext _context;
        private readonly IPasswordService _passwordService;

        public TokenService(
            IConfiguration configuration,
            IApplicationDbContext context,
            IPasswordService passwordService)
        {
            _configuration = configuration;
            _context = context;
            _passwordService = passwordService;
        }

        public string GenerateAccessToken(User user)
        {
            var jwtSettings = _configuration.GetSection("Jwt");
            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSettings["Key"]!));
            var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var expires = DateTime.UtcNow.AddMinutes(
                Convert.ToDouble(jwtSettings["AccessTokenExpiryMinutes"] ?? "15"));

            var claims = new[]
            {
                new Claim(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
                new Claim(JwtRegisteredClaimNames.Email, user.Email),
                new Claim(ClaimTypes.Name, user.Username),
                new Claim(ClaimTypes.Role, user.Role.ToString()),
                new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
            };

            var token = new JwtSecurityToken(
                issuer: jwtSettings["Issuer"],
                audience: jwtSettings["Audience"],
                claims: claims,
                expires: expires,
                signingCredentials: credentials
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

        private RefreshToken GenerateRefreshToken(User user, string ipAddress)
        {
            using var rng = RandomNumberGenerator.Create();
            var randomBytes = new byte[64];
            rng.GetBytes(randomBytes);

            var token = Convert.ToBase64String(randomBytes);

            // Hash the token before storing
            var tokenHash = _passwordService.HashPassword(token);

            return new RefreshToken
            {
                Id = Guid.NewGuid(),
                UserId = user.Id,
                Token = tokenHash,
                IssuedAt = DateTime.UtcNow,
                ExpiresAt = DateTime.UtcNow.AddDays(
                    Convert.ToDouble(_configuration["Jwt:RefreshTokenExpiryDays"] ?? "7")),
                IpAddress = ipAddress,
                IsUsed = false,
                IsRevoked = false
            };
        }

        public async Task<AuthResponseDto> GenerateTokensAsync(User user, string ipAddress)
        {
            var accessToken = GenerateAccessToken(user);
            var refreshToken = GenerateRefreshToken(user, ipAddress);

            // Save refresh token to database
            _context.RefreshTokens.Add(refreshToken);

            // Remove old refresh tokens (keep only last 5)
            await RemoveOldRefreshTokensAsync(user.Id);

            // Update user last login
            user.LastLoginAt = DateTime.UtcNow;
            _context.Users.Update(user);

            await _context.SaveChangesAsync();

            return new AuthResponseDto
            {
                AccessToken = accessToken,
                RefreshToken = refreshToken.Token,
                AccessTokenExpiresAt = DateTime.UtcNow.AddMinutes(
                    Convert.ToDouble(_configuration["Jwt:AccessTokenExpiryMinutes"] ?? "15")),
                RefreshTokenExpiresAt = refreshToken.ExpiresAt,
                UserId = user.Id,
                Email = user.Email,
                Username = user.Username,
                Role = user.Role.ToString()
            };
        }

        public async Task<AuthResponseDto> RefreshTokenAsync(string refreshToken, string ipAddress)
        {
            // Find token in database
            var tokenHash = _passwordService.HashPassword(refreshToken);
            var storedToken = await _context.RefreshTokens
                .Include(rt => rt.User)
                .FirstOrDefaultAsync(rt => rt.Token == tokenHash);

            if (storedToken == null)
                throw new UnauthorizedAccessException("Invalid refresh token");

            if (!storedToken.IsActive)
                throw new UnauthorizedAccessException("Token is no longer active");

            if (storedToken.User == null || !storedToken.User.IsActive)
                throw new UnauthorizedAccessException("User is no longer active");

            // Revoke the used token
            storedToken.IsUsed = true;
            storedToken.UsedAt = DateTime.UtcNow;
            storedToken.ReasonRevoked = "Refreshed";
            _context.RefreshTokens.Update(storedToken);

            // Generate new tokens
            var newTokens = await GenerateTokensAsync(storedToken.User, ipAddress);

            // Link new token to old one
            var newTokenHash = _passwordService.HashPassword(newTokens.RefreshToken);
            var newStoredToken = await _context.RefreshTokens
                .FirstOrDefaultAsync(rt => rt.Token == newTokenHash);

            if (newStoredToken != null)
            {
                newStoredToken.ReplacedByToken = storedToken.Token;
                _context.RefreshTokens.Update(newStoredToken);
            }

            await _context.SaveChangesAsync();

            return newTokens;
        }

        public async Task<bool> RevokeTokenAsync(string refreshToken, string ipAddress, string reason = null)
        {
            var tokenHash = _passwordService.HashPassword(refreshToken);
            var storedToken = await _context.RefreshTokens
                .Include(rt => rt.User)
                .FirstOrDefaultAsync(rt => rt.Token == tokenHash);

            if (storedToken == null)
                return false;

            if (!storedToken.IsActive)
                return false;

            // Revoke token
            storedToken.IsRevoked = true;
            storedToken.RevokedAt = DateTime.UtcNow;
            storedToken.ReasonRevoked = reason ?? "Revoked by user";
            storedToken.IpAddress = ipAddress;

            _context.RefreshTokens.Update(storedToken);
            await _context.SaveChangesAsync();

            return true;
        }

        public async Task<bool> RevokeAllTokensForUserAsync(Guid userId, string ipAddress, string reason = null)
        {
            var activeTokens = await _context.RefreshTokens
                .Where(rt => rt.UserId == userId && rt.IsActive)
                .ToListAsync();

            if (!activeTokens.Any())
                return false;

            foreach (var token in activeTokens)
            {
                token.IsRevoked = true;
                token.RevokedAt = DateTime.UtcNow;
                token.ReasonRevoked = reason ?? "Revoked all tokens";
                token.IpAddress = ipAddress;
            }

            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<List<RefreshToken>> GetUserTokensAsync(Guid userId)
        {
            return await _context.RefreshTokens
                .Where(rt => rt.UserId == userId)
                .OrderByDescending(rt => rt.IssuedAt)
                .ToListAsync();
        }

        public async Task<bool> ValidateRefreshTokenAsync(string token)
        {
            var tokenHash = _passwordService.HashPassword(token);
            var storedToken = await _context.RefreshTokens
                .FirstOrDefaultAsync(rt => rt.Token == tokenHash);

            return storedToken != null && storedToken.IsActive;
        }

        private async Task RemoveOldRefreshTokensAsync(Guid userId)
        {
            var userTokens = await _context.RefreshTokens
                .Where(rt => rt.UserId == userId)
                .OrderByDescending(rt => rt.IssuedAt)
                .ToListAsync();

            // Keep only last 5 tokens
            if (userTokens.Count > 5)
            {
                var tokensToRemove = userTokens.Skip(5).ToList();
                _context.RefreshTokens.RemoveRange(tokensToRemove);
            }

            // Also remove expired tokens
            var expiredTokens = userTokens
                .Where(rt => rt.ExpiresAt < DateTime.UtcNow || !rt.IsActive)
                .ToList();

            if (expiredTokens.Any())
            {
                _context.RefreshTokens.RemoveRange(expiredTokens);
            }
        }

        public async Task CleanupExpiredTokensAsync()
        {
            var expiredTokens = await _context.RefreshTokens
                .Where(rt => rt.ExpiresAt < DateTime.UtcNow || !rt.IsActive)
                .ToListAsync();

            if (expiredTokens.Any())
            {
                _context.RefreshTokens.RemoveRange(expiredTokens);
                await _context.SaveChangesAsync();
            }
        }
    }


}