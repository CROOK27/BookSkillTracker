using BookSkillsTracker.Application.BookSkills.Queries.GetSkillList;
using System.Collections.Generic;

namespace BookSkillsTracker.Application.Skills.Queries.GetSkillList  // ИЗМЕНИТЬ
{
    public class SkillListVm
    {
        public IList<SkillLookupDto> Skills { get; set; } = new List<SkillLookupDto>();
    }
}