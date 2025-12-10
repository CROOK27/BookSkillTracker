using BookSkillsTracker.Domain;
using BookSkillsTracker.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace BookSkillsTracker.Application.Interfaces
{
    public interface IBookSkillsDbContext
    {
        DbSet<Book> Books { get; set; }
        DbSet<User> Users { get; set; }
        DbSet<Skill> Skills { get; set; }
        DbSet<BookSkill> BookSkills { get; set; }
        DbSet<UserBook> UserBooks { get; set; }
        DbSet<UserSkill> UserSkills { get; set; }

        Task<int> SaveChangesAsync(CancellationToken cancellationToken);
        int SaveChanges();

        // Если у вас есть эти методы в интерфейсе, их нужно реализовать:
        Task BeginTransactionAsync(CancellationToken cancellationToken = default);
        Task CommitTransactionAsync(CancellationToken cancellationToken = default);
        Task RollbackTransactionAsync(CancellationToken cancellationToken = default);
    }
}