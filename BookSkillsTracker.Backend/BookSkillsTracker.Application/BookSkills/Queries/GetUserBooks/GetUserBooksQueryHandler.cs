using BookSkillsTracker.Application.Books.Commands.UpdateBook;
using BookSkillsTracker.Application.BookSkills.Queries.GetUserBooks;
using BookSkillsTracker.Application.Interfaces;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace BookSkillsTracker.Application.UserBooks.Queries.GetUserBooks
{
    public class GetUserBooksQueryHandler : IRequestHandler<GetUserBooksQuery, UserBookListVm>
    {
        private readonly IApplicationDbContext _context;
        private readonly ICurrentUserService _currentUserService;

        public GetUserBooksQueryHandler(
            IApplicationDbContext context,
            ICurrentUserService currentUserService)
        {
            _context = context;
            _currentUserService = currentUserService;
        }

        public async Task<UserBookListVm> Handle(GetUserBooksQuery request, CancellationToken cancellationToken)
        {
            var userId = _currentUserService.UserId;

            var query = _context.UserBooks
                .Where(ub => ub.UserId == userId)
                .Include(ub => ub.Book)
                    .ThenInclude(b => b.BookSkills)
                        .ThenInclude(bs => bs.Skill)
                .AsQueryable();

            if (!string.IsNullOrEmpty(request.Status))
            {
                query = query.Where(ub => ub.Status.ToString() == request.Status);
            }

            var userBooks = await query
                .Select(ub => new UserBookDto
                {
                    Id = ub.Id,
                    BookId = ub.BookId,
                    BookTitle = ub.Book.Title,
                    BookAuthor = ub.Book.Author,
                    BookCoverImageUrl = ub.Book.CoverImageUrl,
                    Status = ub.Status.ToString(),
                    StartDate = ub.StartDate,
                    EndDate = ub.EndDate,
                    Rating = ub.Rating,
                    Notes = ub.Notes,
                    Skills = ub.Book.BookSkills.Select(bs => bs.Skill.Name).ToList()
                })
                .ToListAsync(cancellationToken);

            return new UserBookListVm { UserBooks = userBooks };
        }
    }
}