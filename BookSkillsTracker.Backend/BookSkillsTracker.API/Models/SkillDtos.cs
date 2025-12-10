using System;
using System.ComponentModel.DataAnnotations;

namespace BookSkillsTracker.API.Models.Dtos
{
    public class CreateSkillDto
    {
        [Required]
        [MaxLength(100)]
        public string Name { get; set; } = string.Empty;

        [MaxLength(500)]
        public string? Description { get; set; }

        [Required]
        public string Category { get; set; } = string.Empty; // "Technical", "SoftSkills", etc.
    }

    public class UpdateSkillDto
    {
        [MaxLength(100)]
        public string? Name { get; set; }

        [MaxLength(500)]
        public string? Description { get; set; }

        public string? Category { get; set; }
    }

    public class SkillResponseDto
    {
        public Guid Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
    }
}