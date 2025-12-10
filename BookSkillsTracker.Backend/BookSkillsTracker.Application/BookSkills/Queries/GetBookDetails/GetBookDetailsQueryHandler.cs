using BookSkillsTracker.Application.Common.Exceptions;
using BookSkillsTracker.Application.Interfaces;
using BookSkillsTracker.Domain.Entities;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace BookSkillsTracker.Application.Books.Queries.GetBookDetails
{
    public class GetBookDetailsQueryHandler : IRequestHandler<GetBookDetailsQuery, BookDetailsVm>
    {
        private readonly IApplicationDbContext _context;

        public GetBookDetailsQueryHandler(IApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<BookDetailsVm> Handle(GetBookDetailsQuery request, CancellationToken cancellationToken)
        {
            var book = await _context.Books
                .Include(b => b.BookSkills)
                    .ThenInclude(bs => bs.Skill)
                .FirstOrDefaultAsync(b => b.Id == request.Id, cancellationToken);

            if (book == null)
            {
                throw new NotFoundException(nameof(Book), request.Id);
            }

            var bookDetails = new BookDetailsVm
            {
                Id = book.Id,
                Title = book.Title,
                Author = book.Author,
                Description = book.Description,
                CoverImageUrl = book.CoverImageUrl,
                BookLink = book.BookLink,
                CreatedBy = book.CreatedBy,
                CreatedAt = book.CreatedAt
            };

            if (book.BookSkills != null)
            {
                foreach (var bookSkill in book.BookSkills)
                {
                    if (bookSkill.Skill != null)
                    {
                        bookDetails.Skills.Add(new SkillDto
                        {
                            Id = bookSkill.Skill.Id,
                            Name = bookSkill.Skill.Name,
                            Description = bookSkill.Skill.Description,
                            Category = bookSkill.Skill.Category.ToString()
                        });
                    }
                }
            }

            return bookDetails;
        }
    }
}