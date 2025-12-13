using BookSkillsTracker.Application.Interfaces;
using BookSkillsTracker.Domain;
using BookSkillsTracker.Domain.Entities;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace BookSkillsTracker.Application.UserBooks.Commands.UpdateBookStatus
{
    public class UpdateBookStatusCommand : IRequest<Unit>
    {
        public Guid BookId { get; set; }
        public string Status { get; set; } = string.Empty;
        public int? Rating { get; set; }
        public string? Notes { get; set; }
        public Guid UserId { get; set; }
    }

    public class UpdateBookStatusCommandHandler : IRequestHandler<UpdateBookStatusCommand, Unit>
    {
        private readonly IApplicationDbContext _context;
        private readonly ICurrentUserService _currentUserService;

        public UpdateBookStatusCommandHandler(
            IApplicationDbContext context,
            ICurrentUserService currentUserService)
        {
            _context = context;
            _currentUserService = currentUserService;
        }

        public async Task<Unit> Handle(UpdateBookStatusCommand request, CancellationToken cancellationToken)
        {
            var userId = _currentUserService.UserId;

            if (!Enum.TryParse<BookStatus>(request.Status, out var bookStatus))
                throw new Exception($"Invalid status. Valid values are: {string.Join(", ", Enum.GetNames(typeof(BookStatus)))}");

            var userBook = await _context.UserBooks
                .FirstOrDefaultAsync(ub => ub.UserId == userId && ub.BookId == request.BookId, cancellationToken);

            if (userBook == null)
                throw new Exception("Book not found in user's collection");

            userBook.Status = bookStatus;

            if (bookStatus == BookStatus.Reading && !userBook.StartDate.HasValue)
                userBook.StartDate = DateTime.UtcNow;

            if (bookStatus == BookStatus.Completed && !userBook.EndDate.HasValue)
                userBook.EndDate = DateTime.UtcNow;

            if (request.Rating.HasValue)
                userBook.Rating = request.Rating;

            if (request.Notes != null)
                userBook.Notes = request.Notes;

            await _context.SaveChangesAsync(cancellationToken);
            return Unit.Value;
        }
    }
}