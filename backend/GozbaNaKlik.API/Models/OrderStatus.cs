namespace GozbaNaKlik.API.Models
{
    public static class OrderStatus
    {
        public const string Pending = "Pending";
        public const string InPreparation = "InPreparation";
        public const string Completed = "Completed";
        public const string Rejected = "Rejected";

        public static readonly string[] All =
        {
            Pending,
            InPreparation,
            Completed,
            Rejected
        };
    }
}