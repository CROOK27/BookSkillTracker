using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using System;
using System.Threading.Tasks;
using MediatR;
using System.Security.Claims;
using BookSkillsTracker.Application.UserBooks.Queries.GetUserBooks;
using BookSkillsTracker.Application.UserBooks.Commands.AddBookToUser;
using BookSkillsTracker.Application.UserBooks.Commands.UpdateBookStatus;
using BookSkillsTracker.Application.UserBooks.Commands.RemoveBookFromUser;
using BookSkillsTracker.Application.Books.Commands.MarkBookAsCompleted; // Добавить эту строку

namespace BookSkillsTracker.API.Controllers
{
    [ApiController]
    [Route("api/user/books")]
    [Authorize]
    public class UserBooksController : ControllerBase
    {
        private readonly IMediator _mediator;

        public UserBooksController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [HttpGet]
        public async Task<IActionResult> GetUserBooks([FromQuery] string status = null)
        {
            try
            {
                // Получаем ID пользователя из токена
                var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
                if (string.IsNullOrEmpty(userIdString))
                {
                    return Unauthorized(new { error = "Не удалось определить пользователя" });
                }

                var userId = Guid.Parse(userIdString);

                var query = new GetUserBooksQuery
                {
                    UserId = userId,
                    Status = status
                };

                var result = await _mediator.Send(query);

                return Ok(new
                {
                    success = true,
                    data = result
                });
            }
            catch (Exception ex)
            {
                return BadRequest(new
                {
                    success = false,
                    error = ex.Message
                });
            }
        }

        [HttpPost]
        public async Task<IActionResult> AddBook([FromBody] AddBookToUserCommand command)
        {
            try
            {
                // Получаем ID пользователя из токена
                var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
                if (string.IsNullOrEmpty(userIdString))
                {
                    return Unauthorized(new { error = "Не удалось определить пользователя" });
                }

                var userId = Guid.Parse(userIdString);

                // Устанавливаем UserId в команде
                var enhancedCommand = new AddBookToUserCommand
                {
                    BookId = command.BookId,
                    UserId = userId, // Добавляем UserId
                    Status = command.Status
                };

                var userBookId = await _mediator.Send(enhancedCommand);

                return Ok(new
                {
                    success = true,
                    data = new { id = userBookId },
                    message = "Книга успешно добавлена в библиотеку"
                });
            }
            catch (Exception ex)
            {
                return BadRequest(new
                {
                    success = false,
                    error = ex.Message
                });
            }
        }

        [HttpPut("{bookId}")]
        public async Task<IActionResult> UpdateStatus(Guid bookId, [FromBody] UpdateBookStatusCommand command)
        {
            try
            {
                // Получаем ID пользователя из токена
                var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
                if (string.IsNullOrEmpty(userIdString))
                {
                    return Unauthorized(new { error = "Не удалось определить пользователя" });
                }

                var userId = Guid.Parse(userIdString);

                // Устанавливаем ID книги и пользователя
                command.BookId = bookId;
                command.UserId = userId;

                await _mediator.Send(command);

                return Ok(new
                {
                    success = true,
                    message = "Статус книги успешно обновлен"
                });
            }
            catch (Exception ex)
            {
                return BadRequest(new
                {
                    success = false,
                    error = ex.Message
                });
            }
        }

        // ДОБАВИТЬ ЭТОТ МЕТОД - для завершения книги
        [HttpPost("{bookId}/complete")]
        public async Task<IActionResult> CompleteBook(Guid bookId, [FromBody] CompleteBookDto dto)
        {
            try
            {
                // Получаем ID пользователя из токена
                var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
                if (string.IsNullOrEmpty(userIdString))
                {
                    return Unauthorized(new { error = "Не удалось определить пользователя" });
                }

                var userId = Guid.Parse(userIdString);

                var command = new MarkBookAsCompletedCommand
                {
                    BookId = bookId,
                    Rating = dto.Rating,
                    Notes = dto.Notes
                };

                await _mediator.Send(command);

                return Ok(new
                {
                    success = true,
                    message = "Книга отмечена как прочитанная. Навыки добавлены в профиль."
                });
            }
            catch (Exception ex)
            {
                return BadRequest(new
                {
                    success = false,
                    error = ex.Message
                });
            }
        }

        [HttpDelete("{bookId}")]
        public async Task<IActionResult> RemoveBook(Guid bookId)
        {
            try
            {
                // Получаем ID пользователя из токена
                var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
                if (string.IsNullOrEmpty(userIdString))
                {
                    return Unauthorized(new { error = "Не удалось определить пользователя" });
                }

                var userId = Guid.Parse(userIdString);

                var command = new RemoveBookFromUserCommand
                {
                    BookId = bookId,
                    UserId = userId
                };

                await _mediator.Send(command);

                return Ok(new
                {
                    success = true,
                    message = "Книга удалена из библиотеки"
                });
            }
            catch (Exception ex)
            {
                return BadRequest(new
                {
                    success = false,
                    error = ex.Message
                });
            }
        }
    }
}