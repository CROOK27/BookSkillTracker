using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using BookSkillsTracker.Domain.Entities;

namespace BookSkillsTracker.Infrastructure.Data.EntityConfigurations
{
    public class SkillConfiguration : IEntityTypeConfiguration<Skill>
    {
        public void Configure(EntityTypeBuilder<Skill> builder)
        {
            builder.HasKey(s => s.Id);
            builder.Property(s => s.Name).IsRequired().HasMaxLength(100);
            builder.HasIndex(s => s.Name).IsUnique();
            builder.Property(s => s.Description).HasMaxLength(500);
            builder.Property(s => s.Category).IsRequired();

            builder.HasMany(s => s.BookSkills)
                .WithOne(bs => bs.Skill)
                .HasForeignKey(bs => bs.SkillId);
        }
    }
}