using System;
using System.Collections.Generic;

namespace BookSkillsTracker.Application.Books.Queries.GetBookDetails
{
    public class BookDetailsVm
    {
        public Guid Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Author { get; set; } = string.Empty;
        public string? Description { get; set; }
        public string? CoverImageUrl { get; set; }
        public string? BookLink { get; set; }
        public Guid CreatedBy { get; set; }
        public DateTime CreatedAt { get; set; }
        public List<SkillDto> Skills { get; set; } = new List<SkillDto>();
    }
    public class SkillDto
    {
        public Guid Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string? Description { get; set; }
        public string Category { get; set; } = string.Empty; // Просто string
    }
}
