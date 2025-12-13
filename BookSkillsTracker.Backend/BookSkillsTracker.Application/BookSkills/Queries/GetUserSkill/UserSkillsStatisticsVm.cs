using System.Collections.Generic;

namespace BookSkillsTracker.Application.UserSkills.ViewModels
{
    public class UserSkillsStatisticsVm
    {
        public int TotalSkills { get; set; }
        public double AverageConfidence { get; set; }
        public UserSkillVm? TopSkill { get; set; }
        public int RecentSkills { get; set; }
        public Dictionary<string, int> CategoryDistribution { get; set; } = new Dictionary<string, int>();
    }
}