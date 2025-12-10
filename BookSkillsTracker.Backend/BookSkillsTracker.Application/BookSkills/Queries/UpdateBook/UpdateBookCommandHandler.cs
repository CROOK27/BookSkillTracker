using BookSkillsTracker.Application.Common.Exceptions; // Используйте свои исключения
using BookSkillsTracker.Application.Interfaces;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace BookSkillsTracker.Application.Books.Commands.UpdateBook
{

    public class UpdateBookCommandHandler : IRequestHandler<UpdateBookCommand, Unit>
    {
        private readonly IApplicationDbContext _context;

        public UpdateBookCommandHandler(IApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<Unit> Handle(UpdateBookCommand request, CancellationToken cancellationToken)
        {
            var book = await _context.Books
                .Include(b => b.BookSkills)
                .FirstOrDefaultAsync(b => b.Id == request.Id, cancellationToken);

            if (book == null) throw new Exception("Book not found");

            if (!string.IsNullOrEmpty(request.Title)) book.Title = request.Title;
            if (!string.IsNullOrEmpty(request.Author)) book.Author = request.Author;
            if (request.Description != null) book.Description = request.Description;
            if (request.CoverImageUrl != null) book.CoverImageUrl = request.CoverImageUrl;
            if (request.BookLink != null) book.BookLink = request.BookLink;

            if (request.SkillIds != null)
            {
                var existingSkills = book.BookSkills.ToList();
                foreach (var existingSkill in existingSkills)
                    _context.BookSkills.Remove(existingSkill);

                foreach (var skillId in request.SkillIds)
                {
                    var skillExists = await _context.Skills.AnyAsync(s => s.Id == skillId, cancellationToken);
                    if (!skillExists) continue;

                    var bookSkill = new Domain.Entities.BookSkill
                    {
                        Id = Guid.NewGuid(),
                        BookId = book.Id,
                        SkillId = skillId
                    };
                    await _context.BookSkills.AddAsync(bookSkill, cancellationToken);
                }
            }

            await _context.SaveChangesAsync(cancellationToken);
            return Unit.Value;
        }
    }
}