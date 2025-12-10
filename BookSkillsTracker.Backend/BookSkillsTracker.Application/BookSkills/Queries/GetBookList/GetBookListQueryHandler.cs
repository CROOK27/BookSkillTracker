using MediatR;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using BookSkillsTracker.Application.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace BookSkillsTracker.Application.Books.Queries.GetBookList
{
    public class GetBookListQueryHandler : IRequestHandler<GetBookListQuery, BookListVm>
    {
        private readonly IApplicationDbContext _context;

        public GetBookListQueryHandler(IApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<BookListVm> Handle(GetBookListQuery request, CancellationToken cancellationToken)
        {
            var query = _context.Books.AsQueryable();

            if (!string.IsNullOrEmpty(request.Search))
            {
                query = query.Where(b =>
                    b.Title.Contains(request.Search) ||
                    b.Author.Contains(request.Search));
            }

            if (!string.IsNullOrEmpty(request.Skill))
            {
                query = query.Where(b =>
                    b.BookSkills.Any(bs => bs.Skill.Name.Contains(request.Skill)));
            }

            var books = await query
                .Select(b => new BookLookupDto
                {
                    Id = b.Id,
                    Title = b.Title,
                    Author = b.Author,
                    CoverImageUrl = b.CoverImageUrl,
                    Skills = b.BookSkills.Select(bs => bs.Skill.Name).ToList()
                })
                .ToListAsync(cancellationToken);

            return new BookListVm { Books = books };
        }
    }
}