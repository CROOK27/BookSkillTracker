using BookSkillsTracker.Domain;
using BookSkillsTracker.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using System.Threading;
using System.Threading.Tasks;

namespace BookSkillsTracker.Application.Interfaces
{
    public interface IApplicationDbContext
    {
        DbSet<Book> Books { get; set; }
        DbSet<Skill> Skills { get; set; }
        DbSet<User> Users { get; set; }
        DbSet<UserBook> UserBooks { get; set; }
        DbSet<UserSkill> UserSkills { get; set; }
        DbSet<BookSkill> BookSkills { get; set; }
        DbSet<RefreshToken> RefreshTokens { get; set; }

        Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
    }
}