using MediatR;
using System;

namespace BookSkillsTracker.Application.UserSkills.Commands
{
    public class UpdateUserSkillConfidenceCommand : IRequest<Unit>
    {
        public Guid UserSkillId { get; set; }
        public int ConfidenceLevel { get; set; }
        public string? Notes { get; set; }
    }
}