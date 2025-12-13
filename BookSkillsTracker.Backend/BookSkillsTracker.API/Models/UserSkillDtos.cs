using System;
using System.ComponentModel.DataAnnotations;

namespace BookSkillsTracker.API.Models.Dtos
{
    public class AddUserSkillDto
    {
        [Required(ErrorMessage = "SkillId is required")]
        public Guid SkillId { get; set; }

        [Range(1, 10, ErrorMessage = "Confidence level must be between 1 and 10")]
        public int ConfidenceLevel { get; set; } = 5;

        public DateTime AcquiredDate { get; set; } = DateTime.UtcNow;

        [StringLength(500, ErrorMessage = "Notes cannot exceed 500 characters")]
        public string? Notes { get; set; }
    }

    public class UpdateUserSkillDto
    {
        [Range(1, 10, ErrorMessage = "Confidence level must be between 1 and 10")]
        public int ConfidenceLevel { get; set; }

        [StringLength(500, ErrorMessage = "Notes cannot exceed 500 characters")]
        public string? Notes { get; set; }
    }
}