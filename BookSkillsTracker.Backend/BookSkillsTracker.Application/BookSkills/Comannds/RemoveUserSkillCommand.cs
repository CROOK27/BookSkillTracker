using MediatR;
using System;

namespace BookSkillsTracker.Application.UserSkills.Commands
{
    public class RemoveUserSkillCommand : IRequest<Unit>
    {
        public Guid UserSkillId { get; set; }
    }
}