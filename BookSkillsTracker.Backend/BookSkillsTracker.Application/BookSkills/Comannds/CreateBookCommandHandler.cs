using BookSkillsTracker.Application.Interfaces;
using BookSkillsTracker.Domain.Entities;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace BookSkillsTracker.Application.Books.Commands.CreateBook
{
    public class CreateBookCommandHandler : IRequestHandler<CreateBookCommand, Guid>
    {
        private readonly IApplicationDbContext _context;

        public CreateBookCommandHandler(IApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<Guid> Handle(CreateBookCommand request, CancellationToken cancellationToken)
        {
            // Создаем книгу
            var book = new Book
            {
                Id = Guid.NewGuid(),
                Title = request.Title,
                Author = request.Author,
                Description = request.Description,
                CoverImageUrl = request.CoverImageUrl,
                BookLink = request.BookLink,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            _context.Books.Add(book);

            // Добавляем связанные навыки, если они есть
            if (request.SkillIds != null && request.SkillIds.Any())
            {
                foreach (var skillId in request.SkillIds)
                {
                    // Проверяем, существует ли навык
                    var skillExists = await _context.Skills
                        .AnyAsync(s => s.Id == skillId, cancellationToken);

                    if (skillExists)
                    {
                        var bookSkill = new BookSkill
                        {
                            Id = Guid.NewGuid(),
                            BookId = book.Id,
                            SkillId = skillId
                        };

                        _context.BookSkills.Add(bookSkill);
                    }
                }
            }

            await _context.SaveChangesAsync(cancellationToken);

            return book.Id;
        }
    }
}