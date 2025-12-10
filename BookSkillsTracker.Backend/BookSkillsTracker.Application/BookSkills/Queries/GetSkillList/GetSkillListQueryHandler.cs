using BookSkillsTracker.Application.Interfaces;
using BookSkillsTracker.Application.Skills.Queries.GetSkillList;
using BookSkillsTracker.Domain.Entities;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace BookSkillsTracker.Application.BookSkills.Queries.GetSkillList
{
    public class GetSkillListQueryHandler : IRequestHandler<GetSkillListQuery, SkillListVm>
    {
        private readonly IApplicationDbContext _context;

        public GetSkillListQueryHandler(IApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<SkillListVm> Handle(GetSkillListQuery request, CancellationToken cancellationToken)
        {
            var query = _context.Skills.AsQueryable();

            if (!string.IsNullOrEmpty(request.Search))
            {
                query = query.Where(s => s.Name.Contains(request.Search));
            }

            if (!string.IsNullOrEmpty(request.Category))
            {
                // Исправлено: сравниваем ToString() или имя enum
                query = query.Where(s => s.Category.ToString() == request.Category);
            }

            var skills = await query
                .Select(s => new SkillLookupDto
                {
                    Id = s.Id,
                    Name = s.Name,
                    Category = s.Category.ToString(), // Исправлено: преобразуем enum в string
                    Description = s.Description,
                    CreatedAt = s.CreatedAt
                })
                .ToListAsync(cancellationToken);

            return new SkillListVm { Skills = skills };
        }
    }
}