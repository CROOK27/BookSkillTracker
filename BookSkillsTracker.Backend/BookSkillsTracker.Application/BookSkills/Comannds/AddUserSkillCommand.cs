using MediatR;
using System;

namespace BookSkillsTracker.Application.UserSkills.Commands
{
    public class AddUserSkillCommand : IRequest<Guid>
    {
        public Guid UserId { get; set; }
        public Guid SkillId { get; set; }
        public int ConfidenceLevel { get; set; }
        public DateTime AcquiredDate { get; set; }
    }
}
