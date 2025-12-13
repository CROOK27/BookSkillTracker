using BookSkillsTracker.Application.BookSkills.Queries.GetUserBooks;
using MediatR;
using System;
using System.Collections.Generic;

namespace BookSkillsTracker.Application.UserBooks.Queries.GetUserBooks
{
    public class GetUserBooksQuery : IRequest<UserBookListVm>
    {
        public string? Status { get; set; }
        public Guid UserId { get; set; }
    }
}