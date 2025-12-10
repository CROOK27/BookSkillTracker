using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using System;
using System.Threading.Tasks;
using MediatR;
using BookSkillsTracker.Application.Books.Commands.MarkBookAsCompleted;
using BookSkillsTracker.Application.BookSkills.Queries.GetUserBooks;
using BookSkillsTracker.Application.UserBooks.Queries.GetUserBooks;
using BookSkillsTracker.Application.UserBooks.Commands.AddBookToUser;
using BookSkillsTracker.Application.UserBooks.Commands.UpdateBookStatus;
using BookSkillsTracker.Application.UserBooks.Commands.RemoveBookFromUser;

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
        public async Task<ActionResult<UserBookListVm>> GetUserBooks([FromQuery] string status = null)
        {
            var query = new GetUserBooksQuery { Status = status };
            var vm = await _mediator.Send(query);
            return Ok(vm);
        }

        [HttpPost]
        public async Task<IActionResult> AddBook([FromBody] AddBookToUserCommand command)
        {
            await _mediator.Send(command);
            return Ok();
        }

        [HttpPut("{bookId}")]
        public async Task<IActionResult> UpdateStatus(Guid bookId, [FromBody] UpdateBookStatusCommand command)
        {
            command.BookId = bookId;
            await _mediator.Send(command);
            return Ok();
        }

        [HttpPost("{bookId}/complete")]
        public async Task<IActionResult> MarkAsCompleted(Guid bookId, [FromBody] MarkBookAsCompletedCommand command)
        {
            command.BookId = bookId;
            await _mediator.Send(command);
            return Ok();
        }

        [HttpDelete("{bookId}")]
        public async Task<IActionResult> RemoveBook(Guid bookId)
        {
            var command = new RemoveBookFromUserCommand { BookId = bookId };
            await _mediator.Send(command);
            return NoContent();
        }
    }
}