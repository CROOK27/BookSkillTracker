using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace BookSkillsTracker.Domain.Entities
{
    public class RefreshToken
    {
        [Key]
        public Guid Id { get; set; }

        [Required]
        [MaxLength(500)]
        public string Token { get; set; } = string.Empty;

        [Required]
        public Guid UserId { get; set; }

        [Required]
        public DateTime IssuedAt { get; set; }

        [Required]
        public DateTime ExpiresAt { get; set; }

        public bool IsUsed { get; set; } = false;

        public bool IsRevoked { get; set; } = false;

        public DateTime? UsedAt { get; set; }

        public DateTime? RevokedAt { get; set; }

        [MaxLength(200)]
        public string? ReplacedByToken { get; set; }

        [MaxLength(200)]
        public string? ReasonRevoked { get; set; }

        [Required]
        [MaxLength(45)]
        public string IpAddress { get; set; } = string.Empty;

        // Navigation property
        public virtual User User { get; set; } = null!;

        // Helper properties
        [NotMapped]
        public bool IsActive => !IsUsed && !IsRevoked && DateTime.UtcNow <= ExpiresAt;

        [NotMapped]
        public bool IsExpired => DateTime.UtcNow > ExpiresAt;
    }
}