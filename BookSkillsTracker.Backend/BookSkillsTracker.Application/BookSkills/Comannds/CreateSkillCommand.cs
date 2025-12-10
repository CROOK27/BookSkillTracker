using MediatR;
using System;
using System.Threading;
using System.Threading.Tasks;
using BookSkillsTracker.Application.Interfaces;
using BookSkillsTracker.Domain;
using BookSkillsTracker.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace BookSkillsTracker.Application.Skills.Commands.CreateSkill
{
    public class CreateSkillCommand : IRequest<Guid>
    {
        public string Name { get; set; } = string.Empty;
        public string? Description { get; set; }
        public SkillCategory Category { get; set; }
    }

    public class CreateSkillCommandHandler : IRequestHandler<CreateSkillCommand, Guid>
    {
        private readonly IApplicationDbContext _context;

        public CreateSkillCommandHandler(IApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<Guid> Handle(CreateSkillCommand request, CancellationToken cancellationToken)
        {
            // Check if skill with same name already exists
            var existingSkill = await _context.Skills
                .FirstOrDefaultAsync(s => s.Name.ToLower() == request.Name.ToLower(), cancellationToken);

            if (existingSkill != null)
            {
                throw new Exception($"Skill with name '{request.Name}' already exists.");
            }

            var skill = new Skill
            {
                Id = Guid.NewGuid(),
                Name = request.Name,
                Description = request.Description,
                Category = request.Category,
                CreatedAt = DateTime.UtcNow
            };

            await _context.Skills.AddAsync(skill, cancellationToken);
            await _context.SaveChangesAsync(cancellationToken);

            return skill.Id;
        }
    }
}