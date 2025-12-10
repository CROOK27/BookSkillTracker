using System;
using System.Collections.Generic;

namespace BookSkillsTracker.Domain.Entities
{
    public class Skill
    {
        public Guid Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public SkillCategory Category { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public virtual ICollection<BookSkill> BookSkills { get; set; } = new List<BookSkill>();
        public virtual ICollection<UserSkill> UserSkills { get; set; } = new List<UserSkill>();
    }

}