using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace BookSkillsTracker.Domain.Entities
{
    public class BookSkill
    {
        [Key]
        public Guid Id { get; set; }

        [Required]
        public Guid BookId { get; set; }

        [Required]
        public Guid SkillId { get; set; }

        [Range(1, 10)]
        public int SkillLevel { get; set; } = 5; // Default level

        // Navigation properties
        public virtual Book Book { get; set; } = null!;
        public virtual Skill Skill { get; set; } = null!;
    }
}