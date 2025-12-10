using System;

namespace BookSkillsTracker.Application.Interfaces
{
    public interface ICurrentUserService
    {
        Guid UserId { get; }  // Исправлено с Guid? на Guid
        string Email { get; }
        bool IsAuthenticated { get; }
    }
}