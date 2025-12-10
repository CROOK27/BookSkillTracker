using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using BookSkillsTracker.Application.Interfaces;

namespace BookSkillsTracker.Application.Books.Commands.UpdateBook
{
    public class UpdateBookCommand : IRequest<Unit>
    {
        public Guid Id { get; set; }
        public string? Title { get; set; }
        public string? Author { get; set; }
        public string? Description { get; set; }
        public string? CoverImageUrl { get; set; }
        public string? BookLink { get; set; }
        public List<Guid>? SkillIds { get; set; } // Используйте List<Guid>?
    }
    public class UserBookDto
    {
            public Guid Id { get; set; }
            public Guid BookId { get; set; }
            public string BookTitle { get; set; } = string.Empty;
            public string BookAuthor { get; set; } = string.Empty;
            public string? BookCoverImageUrl { get; set; }
            public string Status { get; set; } = string.Empty;
            public DateTime? StartDate { get; set; }
            public DateTime? EndDate { get; set; }
            public int? Rating { get; set; }
            public string? Notes { get; set; }
            public List<string> Skills { get; set; } = new List<string>();
    }

}