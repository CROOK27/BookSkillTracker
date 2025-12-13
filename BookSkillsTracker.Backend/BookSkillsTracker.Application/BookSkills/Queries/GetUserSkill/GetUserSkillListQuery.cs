using BookSkillsTracker.Application.UserSkills.ViewModels;
using MediatR;

namespace BookSkillsTracker.Application.UserSkills.Queries
{
    public class GetUserSkillListQuery : IRequest<UserSkillListVm>
    {
        public Guid UserId { get; set; }
        public string? Search { get; set; }
        public string? Category { get; set; }
        public int? MinConfidence { get; set; }
        public int? MaxConfidence { get; set; }
    }
}