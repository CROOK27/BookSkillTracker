using BookSkillsTracker.Application.UserSkills.ViewModels;
using MediatR;

namespace BookSkillsTracker.Application.UserSkills.Queries
{
    public class GetUserSkillStatisticsQuery : IRequest<UserSkillsStatisticsVm>
    {
        public Guid UserId { get; set; }
    }
}