using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using BookSkillsTracker.Domain;

namespace BookSkillsTracker.Persistence.EntityTypeConfigurations
{
    public class BookConfiguration : IEntityTypeConfiguration<Book>
    {
        public void Configure(EntityTypeBuilder<Book> builder)
        {
            builder.HasKey(b => b.Id);
            builder.HasIndex(b => b.Id).IsUnique();

            builder.Property(b => b.Title)
                .HasMaxLength(500)
                .IsRequired();

            builder.Property(b => b.Author)
                .HasMaxLength(300)
                .IsRequired();

            builder.Property(b => b.Description)
                .HasMaxLength(2000);

            builder.HasOne(b => b.CreatedBy)
                .WithMany()
                .HasForeignKey(b => b.CreatedById)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}