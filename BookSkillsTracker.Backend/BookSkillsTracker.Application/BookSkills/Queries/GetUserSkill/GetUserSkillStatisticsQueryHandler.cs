// BookSkillsTracker.Application/UserSkills/Queries/GetUserSkillStatisticsQueryHandler.cs
using BookSkillsTracker.Application.Interfaces;
using BookSkillsTracker.Application.UserSkills.ViewModels;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace BookSkillsTracker.Application.UserSkills.Queries
{
    public class GetUserSkillStatisticsQueryHandler : IRequestHandler<GetUserSkillStatisticsQuery, UserSkillsStatisticsVm>
    {
        private readonly IApplicationDbContext _context;

        public GetUserSkillStatisticsQueryHandler(IApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<UserSkillsStatisticsVm> Handle(GetUserSkillStatisticsQuery request, CancellationToken cancellationToken)
        {
            var userSkills = await _context.UserSkills
                .Include(us => us.Skill)
                .Where(us => us.UserId == request.UserId)
                .ToListAsync(cancellationToken);

            if (!userSkills.Any())
            {
                return new UserSkillsStatisticsVm();
            }

            var totalSkills = userSkills.Count;
            var averageConfidence = Math.Round(userSkills.Average(us => us.ConfidenceLevel), 1);

            var topSkill = userSkills
                .OrderByDescending(us => us.ConfidenceLevel)
                .FirstOrDefault();

            var oneMonthAgo = DateTime.UtcNow.AddMonths(-1);
            var recentSkills = userSkills
                .Count(us => us.AcquiredDate >= oneMonthAgo);

            var categoryDistribution = userSkills
                .GroupBy(us => us.Skill.Category.ToString())
                .ToDictionary(g => g.Key, g => g.Count());

            UserSkillVm? topSkillVm = null;
            if (topSkill != null && topSkill.Skill != null)
            {
                topSkillVm = new UserSkillVm
                {
                    Id = topSkill.Id,
                    SkillId = topSkill.SkillId,
                    Name = topSkill.Skill.Name,
                    Description = topSkill.Skill.Description,
                    Category = topSkill.Skill.Category.ToString(),
                    ConfidenceLevel = topSkill.ConfidenceLevel,
                    AcquiredDate = topSkill.AcquiredDate,
                    BookCount = topSkill.Skill.BookSkills.Count
                };
            }

            return new UserSkillsStatisticsVm
            {
                TotalSkills = totalSkills,
                AverageConfidence = averageConfidence,
                TopSkill = topSkillVm,
                RecentSkills = recentSkills,
                CategoryDistribution = categoryDistribution
            };
        }
    }
}