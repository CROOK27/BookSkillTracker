using BookSkillsTracker.Application.Skills.Queries.GetSkillList;
using MediatR;

namespace BookSkillsTracker.Application.BookSkills.Queries.GetSkillList  // ИЗМЕНИТЬ
{
    public class GetSkillListQuery : IRequest<SkillListVm>
    {
        public string? Category { get; set; }
        public string? Search { get; set; }
    }
}