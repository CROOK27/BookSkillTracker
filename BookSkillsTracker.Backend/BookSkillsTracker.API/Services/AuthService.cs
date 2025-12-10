using BookSkillsTracker.API.Models.Dtos;
using BookSkillsTracker.Application.Interfaces;
using BookSkillsTracker.Domain;
using BookSkillsTracker.Domain.Entities;
using BookSkillsTracker.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using System;
using System.Linq;
using System.Threading.Tasks;

namespace BookSkillsTracker.API.Services
{
    public interface IAuthService
    {
        Task<AuthResponseDto> RegisterAsync(RegisterRequestDto request, string ipAddress);
        Task<AuthResponseDto> LoginAsync(LoginRequestDto request, string ipAddress);
        Task<UserProfileDto> GetUserProfileAsync(Guid userId);
        Task<bool> ChangePasswordAsync(Guid userId, ChangePasswordDto request);
        Task<bool> UpdateUserProfileAsync(Guid userId, UpdateUserProfileDto request);
    }

    public class AuthService : IAuthService
    {
        private readonly IApplicationDbContext _context;
        private readonly IPasswordService _passwordService;
        private readonly ITokenService _tokenService;

        public AuthService(
            IApplicationDbContext context,
            IPasswordService passwordService,
            ITokenService tokenService)
        {
            _context = context;
            _passwordService = passwordService;
            _tokenService = tokenService;
        }

        public async Task<AuthResponseDto> RegisterAsync(RegisterRequestDto request, string ipAddress)
        {
            // Check if user exists
            if (await _context.Users.AnyAsync(u => u.Email == request.Email))
                throw new ArgumentException("User with this email already exists");

            if (await _context.Users.AnyAsync(u => u.Username == request.Username))
                throw new ArgumentException("User with this username already exists");

            // Create user
            var user = new User
            {
                Id = Guid.NewGuid(),
                Email = request.Email,
                Username = request.Username,
                PasswordHash = _passwordService.HashPassword(request.Password),
                Role = UserRole.User,
                CreatedAt = DateTime.UtcNow,
                IsActive = true
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            // Generate tokens
            return await _tokenService.GenerateTokensAsync(user, ipAddress);
        }

        public async Task<AuthResponseDto> LoginAsync(LoginRequestDto request, string ipAddress)
        {
            // Find user
            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.Email == request.Email && u.IsActive);

            if (user == null || !_passwordService.VerifyPassword(request.Password, user.PasswordHash))
                throw new UnauthorizedAccessException("Invalid email or password");

            // Update last login
            user.LastLoginAt = DateTime.UtcNow;
            _context.Users.Update(user);
            await _context.SaveChangesAsync();

            // Generate tokens
            return await _tokenService.GenerateTokensAsync(user, ipAddress);
        }

        public async Task<UserProfileDto> GetUserProfileAsync(Guid userId)
        {
            var user = await _context.Users
                .Include(u => u.UserBooks)
                .Include(u => u.UserSkills)
                .FirstOrDefaultAsync(u => u.Id == userId);

            if (user == null)
                throw new ArgumentException("User not found");

            var booksRead = user.UserBooks?.Count(ub => ub.Status == BookStatus.Completed) ?? 0;
            var skillsAcquired = user.UserSkills?.Count ?? 0;

            return new UserProfileDto
            {
                Id = user.Id,
                Username = user.Username,
                Email = user.Email,
                Role = user.Role.ToString(),
                CreatedAt = user.CreatedAt,
                LastLoginAt = user.LastLoginAt,
                BooksRead = booksRead,
                SkillsAcquired = skillsAcquired
            };
        }

        public async Task<bool> ChangePasswordAsync(Guid userId, ChangePasswordDto request)
        {
            var user = await _context.Users.FindAsync(userId);
            if (user == null)
                throw new ArgumentException("User not found");

            // Verify current password
            if (!_passwordService.VerifyPassword(request.CurrentPassword, user.PasswordHash))
                throw new UnauthorizedAccessException("Current password is incorrect");

            // Update password
            user.PasswordHash = _passwordService.HashPassword(request.NewPassword);
            user.UpdatedAt = DateTime.UtcNow;

            _context.Users.Update(user);

            // Revoke all tokens for security
            await _tokenService.RevokeAllTokensForUserAsync(userId, "System", "Password changed");

            return await _context.SaveChangesAsync() > 0;
        }

        public async Task<bool> UpdateUserProfileAsync(Guid userId, UpdateUserProfileDto request)
        {
            var user = await _context.Users.FindAsync(userId);
            if (user == null)
                throw new ArgumentException("User not found");

            // Check if new username is available
            if (request.Username != user.Username)
            {
                if (await _context.Users.AnyAsync(u => u.Username == request.Username))
                    throw new ArgumentException("Username is already taken");
                user.Username = request.Username;
            }

            user.UpdatedAt = DateTime.UtcNow;
            _context.Users.Update(user);

            return await _context.SaveChangesAsync() > 0;
        }
    }

    public class UpdateUserProfileDto
    {
        public string Username { get; set; }
        public string? FullName { get; set; }
    }
}