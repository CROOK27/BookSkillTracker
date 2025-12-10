using MediatR;
using System;

namespace BookSkillsTracker.Application.Books.Commands.DeleteBook
{
    public class DeleteBookCommand : IRequest<Unit>
    {
        public Guid Id { get; set; }
    }
}