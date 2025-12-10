using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace BookSkillsTracker.API.Models.Dtos
{
    public class CreateBookDto
    {
        [Required]
        [MaxLength(200)]
        public string Title { get; set; } = string.Empty;

        [Required]
        [MaxLength(200)]
        public string Author { get; set; } = string.Empty;

        [MaxLength(2000)]
        public string? Description { get; set; }

        [Url]
        [MaxLength(500)]
        public string? CoverImageUrl { get; set; }

        [Url]
        [MaxLength(500)]
        public string? BookLink { get; set; }

        public List<Guid> SkillIds { get; set; } = new List<Guid>(); // Используйте List<Guid>
    }


}