using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace BookSkillsTracker.Domain.Entities
{
    public class Book
    {
        [Key]
        public Guid Id { get; set; }

        [Required]
        [MaxLength(200)]
        public string Title { get; set; } = string.Empty;

        [Required]
        [MaxLength(200)]
        public string Author { get; set; } = string.Empty;

        public string? Description { get; set; }

        [Url]
        [MaxLength(500)]
        public string? CoverImageUrl { get; set; }

        [Url]
        [MaxLength(500)]
        public string? BookLink { get; set; }

        [Required]
        public Guid CreatedBy { get; set; } // UserId, а не объект User

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Navigation properties
        public virtual ICollection<BookSkill> BookSkills { get; set; } = new List<BookSkill>();
        public virtual ICollection<UserBook> UserBooks { get; set; } = new List<UserBook>();

        // Если нужно ссылаться на пользователя
        public virtual User? CreatedByUser { get; set; }
        public DateTime UpdatedAt { get; set; }
    }
}