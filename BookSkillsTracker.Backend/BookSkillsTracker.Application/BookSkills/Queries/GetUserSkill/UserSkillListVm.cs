using System;
using System.Collections.Generic;

namespace BookSkillsTracker.Application.UserSkills.ViewModels
{
    public class UserSkillListVm
    {
        public IList<UserSkillVm> Skills { get; set; } = new List<UserSkillVm>();
        public int TotalCount { get; set; }
    }

    public class UserSkillVm
    {
        public Guid Id { get; set; }
        public Guid SkillId { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public int ConfidenceLevel { get; set; }
        public DateTime AcquiredDate { get; set; }
        public int BookCount { get; set; }
    }
}