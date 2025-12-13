using MediatR;
using System;
using System.Collections.Generic;

namespace BookSkillsTracker.Application.Books.Commands.CreateBook
{
    public class CreateBookCommand : IRequest<Guid>
    {
        public string Title { get; set; } = string.Empty;
        public string Author { get; set; } = string.Empty;
        public string? Description { get; set; }
        public string? CoverImageUrl { get; set; }
        public string? BookLink { get; set; }
        public List<Guid> SkillIds { get; set; } = new List<Guid>();
    }
}