using System;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.DependencyInjection;
using BookSkillsTracker.API.Services;

namespace BookSkillsTracker.API.Middleware
{
    public class TokenValidationMiddleware
    {
        private readonly RequestDelegate _next;

        public TokenValidationMiddleware(RequestDelegate next)
        {
            _next = next;
        }

        public async Task InvokeAsync(HttpContext context)
        {
            // Skip token validation for anonymous endpoints
            var endpoint = context.GetEndpoint();
            if (endpoint?.Metadata.GetMetadata<Microsoft.AspNetCore.Authorization.AllowAnonymousAttribute>() != null)
            {
                await _next(context);
                return;
            }

            // Check if Authorization header exists
            var authHeader = context.Request.Headers["Authorization"].FirstOrDefault();
            if (!string.IsNullOrEmpty(authHeader) && authHeader.StartsWith("Bearer "))
            {
                var token = authHeader.Substring("Bearer ".Length).Trim();

                // Here you could add additional token validation logic
                // For example, check if token is in a blacklist

                var tokenService = context.RequestServices.GetRequiredService<ITokenService>();

                // Optional: Validate refresh token if provided
                var refreshToken = context.Request.Headers["X-Refresh-Token"].FirstOrDefault();
                if (!string.IsNullOrEmpty(refreshToken))
                {
                    var isValid = await tokenService.ValidateRefreshTokenAsync(refreshToken);
                    if (!isValid)
                    {
                        context.Response.StatusCode = 401;
                        await context.Response.WriteAsync("Invalid refresh token");
                        return;
                    }
                }
            }

            await _next(context);
        }
    }

    public static class TokenValidationMiddlewareExtensions
    {
        public static IApplicationBuilder UseTokenValidation(this IApplicationBuilder builder)
        {
            return builder.UseMiddleware<TokenValidationMiddleware>();
        }
    }
}