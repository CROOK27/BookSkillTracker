using BookSkillsTracker.Application.Interfaces;
using BookSkillsTracker.Domain.Entities;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace BookSkillsTracker.Application.UserSkills.Commands
{
    public class AddUserSkillCommandHandler : IRequestHandler<AddUserSkillCommand, Guid>
    {
        private readonly IApplicationDbContext _context;

        public AddUserSkillCommandHandler(IApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<Guid> Handle(AddUserSkillCommand request, CancellationToken cancellationToken)
        {
            // Проверяем, существует ли пользователь
            var userExists = await _context.Users
                .AnyAsync(u => u.Id == request.UserId, cancellationToken);

            if (!userExists)
            {
                throw new ArgumentException($"User with id {request.UserId} not found");
            }

            // Проверяем, существует ли навык
            var skillExists = await _context.Skills
                .AnyAsync(s => s.Id == request.SkillId, cancellationToken);

            if (!skillExists)
            {
                throw new ArgumentException($"Skill with id {request.SkillId} not found");
            }

            // Проверяем, есть ли уже такой навык у пользователя
            var existingUserSkill = await _context.UserSkills
                .FirstOrDefaultAsync(us => us.UserId == request.UserId && us.SkillId == request.SkillId, cancellationToken);

            if (existingUserSkill != null)
            {
                throw new ArgumentException($"User already has this skill");
            }

            // Создаем новый UserSkill
            var userSkill = new UserSkill
            {
                Id = Guid.NewGuid(),
                UserId = request.UserId,
                SkillId = request.SkillId,
                ConfidenceLevel = request.ConfidenceLevel,
                AcquiredDate = request.AcquiredDate,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            _context.UserSkills.Add(userSkill);
            await _context.SaveChangesAsync(cancellationToken);

            return userSkill.Id;
        }
    }
}