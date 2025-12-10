using System;

namespace BookSkillsTracker.Application.Skills.Queries.GetSkillList  // ИЗМЕНИТЬ
{
    public class SkillLookupDto
    {
        public Guid Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
    }
}