using BookSkillsTracker.API.Models.Dtos;
using BookSkillsTracker.Application.UserSkills.Commands.AddUserSkill;
using BookSkillsTracker.Application.UserSkills.Commands.RemoveUserSkill;
using BookSkillsTracker.Application.UserSkills.Commands.UpdateUserSkillConfidence;
using BookSkillsTracker.Application.UserSkills.Queries.GetUserSkillList;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace BookSkillsTracker.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class UserSkillsController : ControllerBase
    {
        private readonly IMediator _mediator;
        private readonly ICurrentUserService _currentUserService;

        public UserSkillsController(IMediator mediator, ICurrentUserService currentUserService)
        {
            _mediator = mediator;
            _currentUserService = currentUserService;
        }

        [HttpGet]
        [ProducesResponseType(typeof(UserSkillListVm), StatusCodes.Status200OK)]
        public async Task<ActionResult<UserSkillListVm>> GetUserSkills(
            [FromQuery] string search = null,
            [FromQuery] string category = null,
            [FromQuery] int? minConfidence = null,
            [FromQuery] int? maxConfidence = null)
        {
            var query = new GetUserSkillListQuery
            {
                UserId = _currentUserService.UserId,
                Search = search,
                Category = category,
                MinConfidence = minConfidence,
                MaxConfidence = maxConfidence
            };

            var vm = await _mediator.Send(query);
            return Ok(vm);
        }

        [HttpPost]
        [ProducesResponseType(typeof(Guid), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<ActionResult<Guid>> AddUserSkill([FromBody] AddUserSkillDto dto)
        {
            var command = new AddUserSkillCommand
            {
                UserId = _currentUserService.UserId,
                SkillId = dto.SkillId,
                ConfidenceLevel = dto.ConfidenceLevel,
                AcquiredDate = dto.AcquiredDate,
                Notes = dto.Notes
            };

            try
            {
                var userSkillId = await _mediator.Send(command);
                return Ok(userSkillId);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPut("{id}")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> UpdateUserSkill(Guid id, [FromBody] UpdateUserSkillDto dto)
        {
            var command = new UpdateUserSkillConfidenceCommand
            {
                UserSkillId = id,
                ConfidenceLevel = dto.ConfidenceLevel,
                Notes = dto.Notes
            };

            try
            {
                await _mediator.Send(command);
                return Ok(new { message = "Skill updated successfully" });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (KeyNotFoundException)
            {
                return NotFound(new { message = "User skill not found" });
            }
        }

        [HttpDelete("{id}")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> RemoveUserSkill(Guid id)
        {
            var command = new RemoveUserSkillCommand
            {
                UserSkillId = id
            };

            try
            {
                await _mediator.Send(command);
                return Ok(new { message = "Skill removed successfully" });
            }
            catch (KeyNotFoundException)
            {
                return NotFound(new { message = "User skill not found" });
            }
        }

        [HttpGet("statistics")]
        [ProducesResponseType(typeof(UserSkillsStatisticsVm), StatusCodes.Status200OK)]
        public async Task<ActionResult<UserSkillsStatisticsVm>> GetStatistics()
        {
            var query = new GetUserSkillStatisticsQuery
            {
                UserId = _currentUserService.UserId
            };

            var vm = await _mediator.Send(query);
            return Ok(vm);
        }
    }
}