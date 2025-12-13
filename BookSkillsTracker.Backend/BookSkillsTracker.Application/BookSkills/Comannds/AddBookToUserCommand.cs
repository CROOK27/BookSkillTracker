using BookSkillsTracker.Application.Interfaces;
using BookSkillsTracker.Domain;
using BookSkillsTracker.Domain.Entities;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace BookSkillsTracker.Application.UserBooks.Commands.AddBookToUser
{
    public class AddBookToUserCommand : IRequest<Guid>
    {
        public Guid BookId { get; set; }
        public string Status { get; set; } = "WantToRead"; // По умолчанию "Хочу прочитать"
        public Guid UserId { get; set; }
    }

    public class AddBookToUserCommandHandler : IRequestHandler<AddBookToUserCommand, Guid>
    {
        private readonly IApplicationDbContext _context;
        private readonly ICurrentUserService _currentUserService;

        public AddBookToUserCommandHandler(
            IApplicationDbContext context,
            ICurrentUserService currentUserService)
        {
            _context = context;
            _currentUserService = currentUserService;
        }

        public async Task<Guid> Handle(AddBookToUserCommand request, CancellationToken cancellationToken)
        {
            var userId = _currentUserService.UserId;

            // Проверяем, существует ли книга
            var bookExists = await _context.Books
                .AnyAsync(b => b.Id == request.BookId, cancellationToken);

            if (!bookExists)
                throw new Exception("Book not found");

            // Проверяем, есть ли уже эта книга у пользователя
            var existingUserBook = await _context.UserBooks
                .FirstOrDefaultAsync(ub => ub.UserId == userId && ub.BookId == request.BookId, cancellationToken);

            if (existingUserBook != null)
                throw new Exception("Book already exists in user's collection");

            // Проверяем валидность статуса
            if (!Enum.TryParse<BookStatus>(request.Status, out var bookStatus))
                throw new Exception($"Invalid status. Valid values are: {string.Join(", ", Enum.GetNames(typeof(BookStatus)))}");

            var userBook = new UserBook
            {
                Id = Guid.NewGuid(),
                UserId = userId,
                BookId = request.BookId,
                Status = bookStatus,
                StartDate = bookStatus == BookStatus.Reading ? DateTime.UtcNow : null
            };

            await _context.UserBooks.AddAsync(userBook, cancellationToken);
            await _context.SaveChangesAsync(cancellationToken);

            return userBook.Id;
        }
    }
}
