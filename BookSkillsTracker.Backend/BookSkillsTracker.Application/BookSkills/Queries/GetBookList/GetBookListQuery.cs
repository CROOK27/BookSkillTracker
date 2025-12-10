using MediatR;
using System;
using System.Collections.Generic;

namespace BookSkillsTracker.Application.Books.Queries.GetBookList
{
    public class GetBookListQuery : IRequest<BookListVm>
    {
        public string? Search { get; set; }
        public string? Skill { get; set; }
        public string? Category { get; set; }
    }

}