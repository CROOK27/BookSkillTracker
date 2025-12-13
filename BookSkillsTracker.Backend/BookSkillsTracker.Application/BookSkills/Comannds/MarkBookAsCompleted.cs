using BookSkillsTracker.Application.Interfaces;
using BookSkillsTracker.Domain.Entities;
using BookSkillsTracker.Domain; // Добавьте это для BookStatus
using MediatR;
using Microsoft.EntityFrameworkCore;
using System;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace BookSkillsTracker.Application.Books.Commands.MarkBookAsCompleted
{
    public class CompleteBookDto
    {
        public int Rating { get; set; }
        public string? Notes { get; set; }
    }
    public class MarkBookAsCompletedCommand : IRequest<Unit>
    {
        public Guid BookId { get; set; }
        public int Rating { get; set; }
        public string? Notes { get; set; }
    }

    public class MarkBookAsCompletedCommandHandler : IRequestHandler<MarkBookAsCompletedCommand, Unit>
    {
        private readonly IApplicationDbContext _context;
        private readonly ICurrentUserService _currentUserService;

        public MarkBookAsCompletedCommandHandler(
            IApplicationDbContext context,
            ICurrentUserService currentUserService)
        {
            _context = context;
            _currentUserService = currentUserService;
        }

        public async Task<Unit> Handle(MarkBookAsCompletedCommand request, CancellationToken cancellationToken)
        {
            var userId = _currentUserService.UserId;

            // 1. Update book status in user_books
            var userBook = await _context.UserBooks
                .FirstOrDefaultAsync(ub => ub.UserId == userId && ub.BookId == request.BookId, cancellationToken);

            if (userBook == null)
            {
                userBook = new UserBook
                {
                    Id = Guid.NewGuid(),
                    UserId = userId,
                    BookId = request.BookId
                };
                await _context.UserBooks.AddAsync(userBook, cancellationToken);
            }

            userBook.Status = BookStatus.Completed;
            userBook.EndDate = DateTime.UtcNow;
            userBook.Rating = request.Rating;
            userBook.Notes = request.Notes;

            if (!userBook.StartDate.HasValue)
                userBook.StartDate = DateTime.UtcNow;

            // 2. Get skills related to the book
            var bookSkills = await _context.BookSkills
                .Where(bs => bs.BookId == request.BookId)
                .Include(bs => bs.Skill)
                .ToListAsync(cancellationToken);

            // 3. For each skill, create entry in user_skills
            foreach (var bookSkill in bookSkills)
            {
                // Check if user already has this skill from this book
                var existingUserSkill = await _context.UserSkills
                    .FirstOrDefaultAsync(us =>
                        us.UserId == userId &&
                        us.SkillId == bookSkill.SkillId &&
                        us.BookId == request.BookId, cancellationToken);

                if (existingUserSkill == null)
                {
                    var userSkill = new UserSkill
                    {
                        Id = Guid.NewGuid(),
                        UserId = userId,
                        SkillId = bookSkill.SkillId,
                        BookId = request.BookId,
                        AcquiredDate = DateTime.UtcNow,
                        ConfidenceLevel = CalculateConfidenceLevel(request.Rating, bookSkill.SkillLevel)
                    };

                    await _context.UserSkills.AddAsync(userSkill, cancellationToken);
                }
            }

            await _context.SaveChangesAsync(cancellationToken);

            return Unit.Value;
        }

        private int CalculateConfidenceLevel(int userRating, int skillLevel)
        {
            // Simple calculation: average of user rating and skill level
            return (int)Math.Round((userRating + skillLevel) / 2.0);
        }
    }
}