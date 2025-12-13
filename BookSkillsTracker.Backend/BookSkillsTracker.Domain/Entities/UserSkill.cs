using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace BookSkillsTracker.Domain.Entities
{
    public class UserSkill
    {
        [Key]
        public Guid Id { get; set; }

        [Required]
        public Guid UserId { get; set; }

        [Required]
        public Guid SkillId { get; set; }

        public Guid? BookId { get; set; } // Book from which skill was acquired

        [Required]
        public DateTime AcquiredDate { get; set; }

        [Range(1, 10)]
        public int ConfidenceLevel { get; set; }

        // Navigation properties
        public virtual User User { get; set; } = null!;
        public virtual Skill Skill { get; set; } = null!;
        public virtual Book? Book { get; set; }
        public DateTime UpdatedAt { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}