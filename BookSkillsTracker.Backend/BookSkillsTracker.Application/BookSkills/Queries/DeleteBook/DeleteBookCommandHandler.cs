using BookSkillsTracker.Application.Books.Commands.CreateBook;
using BookSkillsTracker.Application.Common.Exceptions;
using BookSkillsTracker.Application.Interfaces;
using BookSkillsTracker.Domain.Entities;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System.Threading;
using System.Threading.Tasks;

namespace BookSkillsTracker.Application.Books.Commands.DeleteBook
{
    public class CreateBookCommandHandler : IRequestHandler<CreateBookCommand, Guid>
    {
        private readonly IApplicationDbContext _context;
        private readonly ICurrentUserService _currentUserService;

        public CreateBookCommandHandler(
            IApplicationDbContext context,
            ICurrentUserService currentUserService)
        {
            _context = context;
            _currentUserService = currentUserService;
        }

        public async Task<Guid> Handle(CreateBookCommand request, CancellationToken cancellationToken)
        {
            var book = new Book
            {
                Id = Guid.NewGuid(),
                Title = request.Title,
                Author = request.Author,
                Description = request.Description,
                CoverImageUrl = request.CoverImageUrl,
                BookLink = request.BookLink,
                CreatedBy = _currentUserService.UserId,
                CreatedAt = DateTime.UtcNow
            };

            await _context.Books.AddAsync(book, cancellationToken);

            if (request.SkillIds != null && request.SkillIds.Count > 0)
            {
                foreach (var skillId in request.SkillIds)
                {
                    var skillExists = await _context.Skills.AnyAsync(s => s.Id == skillId, cancellationToken);
                    if (!skillExists) continue;

                    var bookSkill = new BookSkill
                    {
                        Id = Guid.NewGuid(),
                        BookId = book.Id,
                        SkillId = skillId
                    };
                    await _context.BookSkills.AddAsync(bookSkill, cancellationToken);
                }
            }

            await _context.SaveChangesAsync(cancellationToken);
            return book.Id;
        }
    }
}