using BookSkillsTracker.Application.Interfaces;
using BookSkillsTracker.Domain.Entities;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace BookSkillsTracker.Application.UserBooks.Commands.RemoveBookFromUser
{
    public class RemoveBookFromUserCommand : IRequest<Unit>
    {
        public Guid BookId { get; set; }
        public Guid UserId { get; set; }
    }

    public class RemoveBookFromUserCommandHandler : IRequestHandler<RemoveBookFromUserCommand, Unit>
    {
        private readonly IApplicationDbContext _context;
        private readonly ICurrentUserService _currentUserService;

        public RemoveBookFromUserCommandHandler(
            IApplicationDbContext context,
            ICurrentUserService currentUserService)
        {
            _context = context;
            _currentUserService = currentUserService;
        }

        public async Task<Unit> Handle(RemoveBookFromUserCommand request, CancellationToken cancellationToken)
        {
            var userId = _currentUserService.UserId;

            var userBook = await _context.UserBooks
                .FirstOrDefaultAsync(ub => ub.UserId == userId && ub.BookId == request.BookId, cancellationToken);

            if (userBook == null)
                throw new Exception("Book not found in user's collection");

            _context.UserBooks.Remove(userBook);
            await _context.SaveChangesAsync(cancellationToken);

            return Unit.Value;
        }
    }
}