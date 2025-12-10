using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using System;
using System.Threading.Tasks;
using MediatR;
using BookSkillsTracker.API.Models.Dtos;
using BookSkillsTracker.Application.Books.Commands.CreateBook;
using BookSkillsTracker.Application.Books.Commands.DeleteBook;
using BookSkillsTracker.Application.Books.Commands.UpdateBook;
using BookSkillsTracker.Application.Books.Queries.GetBookDetails;
using BookSkillsTracker.Application.Books.Queries.GetBookList;

namespace BookSkillsTracker.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class BooksController : ControllerBase
    {
        private readonly IMediator _mediator;

        public BooksController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [HttpGet]
        public async Task<ActionResult<BookListVm>> GetAll(
            [FromQuery] string search = null,
            [FromQuery] string skill = null,
            [FromQuery] string category = null)
        {
            var query = new GetBookListQuery
            {
                Search = search,
                Skill = skill,
                Category = category
            };

            var vm = await _mediator.Send(query);
            return Ok(vm);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<BookDetailsVm>> Get(Guid id)
        {
            var query = new GetBookDetailsQuery { Id = id };
            var vm = await _mediator.Send(query);
            return Ok(vm);
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<Guid>> Create([FromBody] CreateBookDto dto)
        {
            var command = new CreateBookCommand
            {
                Title = dto.Title,
                Author = dto.Author,
                Description = dto.Description,
                CoverImageUrl = dto.CoverImageUrl,
                BookLink = dto.BookLink,
                SkillIds = dto.SkillIds
            };

            var bookId = await _mediator.Send(command);
            return Ok(bookId);
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Update(Guid id, [FromBody] UpdateBookDto dto)
        {
            var command = new UpdateBookCommand
            {
                Id = id,
                Title = dto.Title,
                Author = dto.Author,
                Description = dto.Description,
                CoverImageUrl = dto.CoverImageUrl,
                BookLink = dto.BookLink,
                SkillIds = dto.SkillIds
            };

            await _mediator.Send(command);
            return NoContent();
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Delete(Guid id)
        {
            var command = new DeleteBookCommand { Id = id };
            await _mediator.Send(command);
            return NoContent();
        }
    }
}