using System;
using MediatR;

namespace BookSkillsTracker.Application.Books.Queries.GetBookDetails
{
    public class GetBookDetailsQuery : IRequest<BookDetailsVm>
    {
        public Guid Id { get; set; } // Измените на Guid
        public Guid? UserId { get; set; }
    }
}