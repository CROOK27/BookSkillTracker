using BookSkillsTracker.Application.Interfaces;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace BookSkillsTracker.Application.Books.Commands.DeleteBook
{

    public class DeleteBookCommandHandler : IRequestHandler<DeleteBookCommand>
    {
        private readonly IApplicationDbContext _context;

        public DeleteBookCommandHandler(IApplicationDbContext context)
        {
            _context = context;
        }

        public async Task Handle(DeleteBookCommand request, CancellationToken cancellationToken)
        {
            // Находим книгу
            var book = await _context.Books
                .FirstOrDefaultAsync(b => b.Id == request.Id, cancellationToken);

            if (book == null)
            {
                // Книга не найдена
                return;
            }

            // Удаляем связанные BookSkills (навыки книги)
            var bookSkills = await _context.BookSkills
                .Where(bs => bs.BookId == request.Id)
                .ToListAsync(cancellationToken);

            if (bookSkills.Any())
            {
                _context.BookSkills.RemoveRange(bookSkills);
            }

            // Удаляем связанные UserBooks (книги пользователей)
            var userBooks = await _context.UserBooks
                .Where(ub => ub.BookId == request.Id)
                .ToListAsync(cancellationToken);

            if (userBooks.Any())
            {
                _context.UserBooks.RemoveRange(userBooks);
            }

            // Удаляем саму книгу
            _context.Books.Remove(book);

            await _context.SaveChangesAsync(cancellationToken);
        }
    }
}