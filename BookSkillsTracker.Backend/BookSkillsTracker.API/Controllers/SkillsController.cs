using BookSkillsTracker.API.Models.Dtos;
using BookSkillsTracker.Application.BookSkills.Queries.GetSkillList;
using BookSkillsTracker.Application.Skills.Commands.CreateSkill;
using BookSkillsTracker.Application.Skills.Queries.GetSkillList;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Threading.Tasks;

namespace BookSkillsTracker.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class SkillsController : ControllerBase
    {
        private readonly IMediator _mediator;

        public SkillsController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [HttpGet]
        public async Task<ActionResult<SkillListVm>> GetAll(
            [FromQuery] string search = null,
            [FromQuery] string category = null)
        {
            var query = new GetSkillListQuery
            {
                Search = search,
                Category = category
            };

            var vm = await _mediator.Send(query);
            return Ok(vm);
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<Guid>> Create([FromBody] CreateSkillDto dto)
        {
            // Проверяем, что категория валидна
            if (!Enum.TryParse<BookSkillsTracker.Domain.SkillCategory>(dto.Category, out var skillCategory))
            {
                return BadRequest(new { message = $"Invalid category. Valid values are: {string.Join(", ", Enum.GetNames(typeof(BookSkillsTracker.Domain.SkillCategory)))}" });
            }

            var command = new CreateSkillCommand
            {
                Name = dto.Name,
                Description = dto.Description,
                Category = skillCategory
            };

            var skillId = await _mediator.Send(command);
            return Ok(skillId);
        }
    }
}