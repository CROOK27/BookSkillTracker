using BookSkillsTracker.Application.Interfaces;
using BookSkillsTracker.Application.UserSkills.ViewModels;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace BookSkillsTracker.Application.UserSkills.Queries
{
    public class GetUserSkillListQueryHandler : IRequestHandler<GetUserSkillListQuery, UserSkillListVm>
    {
        private readonly IApplicationDbContext _context;

        public GetUserSkillListQueryHandler(IApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<UserSkillListVm> Handle(GetUserSkillListQuery request, CancellationToken cancellationToken)
        {
            var query = _context.UserSkills
                .Include(us => us.Skill)
                .Where(us => us.UserId == request.UserId);

            // Применяем фильтры
            if (!string.IsNullOrEmpty(request.Search))
            {
                query = query.Where(us => us.Skill.Name.Contains(request.Search) ||
                                         (us.Skill.Description != null && us.Skill.Description.Contains(request.Search)));
            }

            if (!string.IsNullOrEmpty(request.Category))
            {
                query = query.Where(us => us.Skill.Category.ToString() == request.Category);
            }

            if (request.MinConfidence.HasValue)
            {
                query = query.Where(us => us.ConfidenceLevel >= request.MinConfidence.Value);
            }

            if (request.MaxConfidence.HasValue)
            {
                query = query.Where(us => us.ConfidenceLevel <= request.MaxConfidence.Value);
            }

            var userSkills = await query
                .Select(us => new UserSkillVm
                {
                    Id = us.Id,
                    SkillId = us.SkillId,
                    Name = us.Skill.Name,
                    Description = us.Skill.Description,
                    Category = us.Skill.Category.ToString(),
                    ConfidenceLevel = us.ConfidenceLevel,
                    AcquiredDate = us.AcquiredDate,
                    BookCount = us.Skill.BookSkills.Count
                })
                .ToListAsync(cancellationToken);

            return new UserSkillListVm
            {
                Skills = userSkills,
                TotalCount = userSkills.Count
            };
        }
    }
}