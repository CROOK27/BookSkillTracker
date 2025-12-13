using BookSkillsTracker.Application.Interfaces;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace BookSkillsTracker.Application.UserSkills.Commands
{
    public class UpdateUserSkillConfidenceCommandHandler : IRequestHandler<UpdateUserSkillConfidenceCommand, Unit>
    {
        private readonly IApplicationDbContext _context;

        public UpdateUserSkillConfidenceCommandHandler(IApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<Unit> Handle(UpdateUserSkillConfidenceCommand request, CancellationToken cancellationToken)
        {
            var userSkill = await _context.UserSkills
                .FirstOrDefaultAsync(us => us.Id == request.UserSkillId, cancellationToken);

            if (userSkill == null)
            {
                throw new ArgumentException($"User skill with id {request.UserSkillId} not found");
            }

            userSkill.ConfidenceLevel = request.ConfidenceLevel;
            userSkill.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync(cancellationToken);

            return Unit.Value;
        }
    }
}